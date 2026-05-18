'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, ShieldAlert, CheckCircle, Info, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { mockUsers, mockSources } from '@/lib/mock-data';
import type { ConflictType, ConflictRecord, ResolutionLog, DismissCategory } from '@/lib/types';
import { PageContainer } from '@/components/layout/PageContainer';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { PageHeader } from '@/components/patterns/PageHeader';
import { Stat } from '@/components/ui/Stat';
import { Pill } from '@/components/ui/Pill';
import { Card } from '@/components/ui/Card';
import { Table, type TableColumn } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { Body } from '@/components/typography/Body';
import { MetaText } from '@/components/ui/MetaText';
import { MetaLabel } from '@/components/ui/MetaLabel';
import { Hairline } from '@/components/ui/Hairline';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { TextLink } from '@/components/ui/TextLink';

type FilterValue = 'all' | 'resolved' | 'dismissed' | ConflictType;
type ConfidenceFilter = 'all' | 'high' | 'low' | 'failed';
type DismissFilter = 'all' | DismissCategory;
type ResolutionRow = ResolutionLog & Record<string, unknown>;

// Baseline conflict-detection moment used to compute avg time to resolution.
const CONFLICT_BASELINE_MS = new Date('2026-05-14T09:00:00Z').getTime();

const TYPE_CHIPS: { value: ConflictType; label: string }[] = [
  { value: 'dataset_version', label: 'Dataset version' },
  { value: 'timepoint', label: 'Timepoint' },
  { value: 'methodology', label: 'Methodology' },
  { value: 'unclassifiable', label: 'Unclassifiable' },
];
const CONFIDENCE_CHIPS: { value: 'high' | 'low' | 'failed'; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'low', label: 'Low' },
  { value: 'failed', label: 'Failed' },
];
const DISMISS_CHIPS: { value: DismissCategory; label: string }[] = [
  { value: 'rounding', label: 'Rounding' },
  { value: 'out_of_scope', label: 'Out of scope' },
  { value: 'methodology_resolved_offline', label: 'Methodology resolved offline' },
  { value: 'duplicate', label: 'Duplicate' },
  { value: 'other', label: 'Other' },
];

function typeChipClass(t: ConflictType | undefined): string {
  if (t === 'dataset_version') return 'bg-info-soft border-blue text-blue';
  if (t === 'timepoint') return 'bg-warning-soft border-amber text-amber';
  if (t === 'methodology') return 'bg-coral-soft border-coral text-coral';
  return 'bg-stripe border-hairline-strong text-faint';
}

function confidenceChipClass(c: ConflictRecord['confidence'] | undefined): string {
  if (c === 'high') return 'bg-success-soft border-green text-green';
  if (c === 'low') return 'bg-warning-soft border-amber text-amber';
  if (c === 'failed') return 'bg-coral-soft border-coral text-coral';
  return '';
}

function dismissCategoryLabel(cat: DismissCategory | null | undefined): string {
  if (!cat) return '';
  return DISMISS_CHIPS.find((d) => d.value === cat)?.label || cat;
}

function formatDuration(ms: number): string {
  if (!isFinite(ms) || ms <= 0) return '—';
  const totalMin = Math.round(ms / 60000);
  if (totalMin < 60) return `${totalMin} min`;
  const hr = Math.floor(totalMin / 60);
  const min = totalMin % 60;
  return min === 0 ? `${hr} hr` : `${hr} hr ${min} min`;
}

export default function AuditLog() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const router = useRouter();
  const { currentUser, submission, resolutions, conflicts, sections } = useAppContext();
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [confidenceFilter, setConfidenceFilter] = useState<ConfidenceFilter>('all');
  const [dismissFilter, setDismissFilter] = useState<DismissFilter>('all');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  if (!currentUser) return null;
  if (currentUser.role !== 'ra_lead') {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <EmptyState
          variant="paper"
          iconTint="coral"
          icon={<ShieldAlert className="w-6 h-6" />}
          title="Access Denied"
          body="The Audit Log is restricted to Regulatory Affairs Leads for compliance purposes."
          action={
            <Button
              variant="primary"
              onClick={() => router.push(`/submissions/${submissionId}`)}>
              Return to Submission
            </Button>
          }
        />
      </div>
    );
  }

  const unresolvedCount = conflicts.filter((c) => c.state === 'detected' || c.state === 'reviewed').length;
  const resolvedCount = conflicts.filter((c) => c.state === 'resolved').length;
  const dismissedCount = conflicts.filter((c) => c.state === 'dismissed').length;

  const resolvedDeltas = resolutions
    .map((res) => new Date(res.createdAt).getTime() - CONFLICT_BASELINE_MS)
    .filter((ms) => isFinite(ms) && ms > 0);
  const avgResolutionLabel =
    resolvedDeltas.length === 0
      ? '—'
      : formatDuration(resolvedDeltas.reduce((a, b) => a + b, 0) / resolvedDeltas.length);

  const filteredResolutions = resolutions.filter((res) => {
    const conflict = conflicts.find((c) => c.id === res.conflictRecordId);
    if (activeFilter === 'resolved' && res.dismissed) return false;
    if (activeFilter === 'dismissed' && !res.dismissed) return false;
    if (
      activeFilter !== 'all' &&
      activeFilter !== 'resolved' &&
      activeFilter !== 'dismissed' &&
      conflict?.conflictType !== activeFilter
    ) {
      return false;
    }
    if (confidenceFilter !== 'all' && conflict?.confidence !== confidenceFilter) return false;
    if (activeFilter === 'dismissed' && dismissFilter !== 'all' && res.dismissCategory !== dismissFilter) {
      return false;
    }
    return true;
  });

  const expandedRow = filteredResolutions.find((r) => r.id === expandedRowId) || null;

  const columns: TableColumn<ResolutionRow>[] = [
    {
      key: 'createdAt',
      header: 'Timestamp',
      weight: 1.1,
      render: (row) => (
        <MetaText tone="faint">{new Date(row.createdAt).toLocaleString()}</MetaText>
      ),
    },
    {
      key: 'section',
      header: 'Section',
      weight: 1,
      render: (row) => {
        const conflict = conflicts.find((c) => c.id === row.conflictRecordId);
        const section = sections.find((s) => s.id === conflict?.sectionId);
        return <span className="font-medium text-ink">{section?.title || 'Unknown Section'}</span>;
      },
    },
    {
      key: 'tags',
      header: 'Tags',
      weight: 1.7,
      render: (row) => {
        const conflict = conflicts.find((c) => c.id === row.conflictRecordId);
        const typeLabel = TYPE_CHIPS.find((t) => t.value === conflict?.conflictType)?.label || 'Unclassifiable';
        return (
          <Cluster gap="tight" align="center">
            <Pill asStatic variant="outlined" className={typeChipClass(conflict?.conflictType)}>{typeLabel}</Pill>
            {conflict?.confidence && (
              <Pill asStatic variant="outlined" className={confidenceChipClass(conflict.confidence)}>
                {conflict.confidence.toUpperCase()}
              </Pill>
            )}
            {row.dismissed ? (
              <Pill asStatic variant="filled" leadingIcon={<Info className="w-3.5 h-3.5" />}>Dismissed</Pill>
            ) : (
              <Pill asStatic variant="outlined" className="bg-success-soft border-green text-green"
                leadingIcon={<CheckCircle className="w-3.5 h-3.5" />}>Resolved</Pill>
            )}
            {row.dismissed && row.dismissCategory && (
              <Pill asStatic variant="filled">{dismissCategoryLabel(row.dismissCategory)}</Pill>
            )}
          </Cluster>
        );
      },
    },
    {
      key: 'rationale',
      header: 'Selected source / rationale',
      weight: 2.2,
      render: (row) => {
        const source = row.selectedSourceId ? mockSources[row.selectedSourceId] : null;
        if (row.dismissed) {
          return (
            <Stack gap="tight">
              <MetaText tone="faint">Reason for dismissal</MetaText>
              <Body size="small" measured={false}>
                {row.dismissReason}
              </Body>
            </Stack>
          );
        }
        return (
          <Stack gap="tight">
            <Body size="small" measured={false} className="font-medium">
              {source?.title}
            </Body>
            {row.rationale && (
              <Body size="small" tone="muted" measured={false}>
                &ldquo;{row.rationale}&rdquo;
              </Body>
            )}
            {row.applyToAll && row.propagatedSectionIds.length > 0 && (
              <MetaText tone="ink" size="sm" className="text-accent">
                Propagated to {row.propagatedSectionIds.length} other section(s)
              </MetaText>
            )}
          </Stack>
        );
      },
    },
    {
      key: 'writer',
      header: 'Writer',
      weight: 0.8,
      render: (row) => {
        const writer = mockUsers.find((u) => u.id === row.writerId);
        return <span className="text-muted">{writer?.name}</span>;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      weight: 0.9,
      align: 'right',
      render: (row) => {
        const isOpen = expandedRowId === row.id;
        const toggle = () => setExpandedRowId(isOpen ? null : row.id);
        return (
          <Cluster gap="tight" align="center" justify="end">
            {row.dismissed && (
              <Button
                variant="ghost"
                size="sm"
                leadingIcon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={() => {
                  // eslint-disable-next-line no-console
                  console.log('[audit] re-open dismissed resolution', row.id);
                }}>
                Re-open
              </Button>
            )}
            <TextLink tone={row.dismissed ? 'muted' : 'coral'} size="sm" onClick={toggle}>
              {isOpen ? 'Hide' : 'View detail'}
            </TextLink>
            {!row.dismissed && (
              <IconButton
                variant="ghost"
                size="sm"
                aria-label={isOpen ? 'Collapse detail' : 'Expand detail'}
                onClick={toggle}>
                {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </IconButton>
            )}
          </Cluster>
        );
      },
    },
  ];

  const renderExpandedDetail = (row: ResolutionRow) => {
    const conflict = conflicts.find((c) => c.id === row.conflictRecordId);
    const sourceA = conflict ? mockSources[conflict.sourceAId] : null;
    const sourceB = conflict ? mockSources[conflict.sourceBId] : null;
    const propagated = row.propagatedSectionIds.map((id) => sections.find((s) => s.id === id)?.title || id);
    const blocked = row.blockedSectionIds.map((id) => sections.find((s) => s.id === id)?.title || id);
    const renderSource = (label: string, src: typeof sourceA) => (
      <Stack gap="tight">
        <MetaLabel tone="muted">{label}</MetaLabel>
        <Body size="small" measured={false}>{src?.title || 'Unknown source'}</Body>
        {src?.version && (
          <MetaText tone="faint" size="sm">{src.version} · {src.lockStatus}</MetaText>
        )}
      </Stack>
    );
    const renderSectionList = (label: string, items: string[], coral = false) => (
      <Stack gap="tight">
        <MetaLabel tone="muted">{label}</MetaLabel>
        <Cluster gap="tight">
          {items.map((t) => (
            <Pill key={t} asStatic variant="outlined" className={coral ? 'bg-coral-soft border-coral text-coral' : ''}>
              {t}
            </Pill>
          ))}
        </Cluster>
      </Stack>
    );
    return (
      <Card variant="soft" padding="md">
        <Stack gap="comfortable">
          <Cluster gap="cozy" align="center" justify="between">
            <MetaLabel tone="muted">Resolution detail</MetaLabel>
            <MetaText tone="faint" size="sm">Audit ID {row.id}</MetaText>
          </Cluster>
          <Hairline style="solid" />
          <div className="grid grid-cols-2 gap-6">
            {renderSource('Source A', sourceA)}
            {renderSource('Source B', sourceB)}
          </div>
          {row.dismissed ? (
            <Stack gap="tight">
              <MetaLabel tone="muted">Dismissal</MetaLabel>
              {row.dismissCategory && (
                <Pill asStatic variant="filled" className="self-start">
                  {dismissCategoryLabel(row.dismissCategory)}
                </Pill>
              )}
              <Body size="small" measured={false}>{row.dismissReason || 'No reason recorded.'}</Body>
            </Stack>
          ) : (
            <Stack gap="tight">
              <MetaLabel tone="muted">Full rationale</MetaLabel>
              <Body size="small" measured={false}>{row.rationale || 'No rationale recorded.'}</Body>
            </Stack>
          )}
          {(propagated.length > 0 || blocked.length > 0) && (
            <div className="grid grid-cols-2 gap-6">
              {propagated.length > 0 && renderSectionList(`Propagated to ${propagated.length} section(s)`, propagated)}
              {blocked.length > 0 && renderSectionList(`Blocked on ${blocked.length} section(s)`, blocked, true)}
            </div>
          )}
        </Stack>
      </Card>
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
              Conflict Resolution Audit Log
            </Body>
            <MetaText tone="faint">{submission.title} ({submission.ndaNumber})</MetaText>
          </Stack>
        </Cluster>
      </header>

      <main className="flex-1 w-full">
        <PageContainer size="lg">
          <Stack gap="hero">
            <PageHeader
              kicker="AUDIT TRAIL"
              subtitle="Compliance-grade resolution history"
              title="Conflict resolutions"
            />

            <div className="grid grid-cols-4 gap-3">
              <Stat label="Unresolved" value={unresolvedCount} />
              <Stat label="Resolved" value={resolvedCount} />
              <Stat label="Dismissed" value={dismissedCount} />
              <Stat label="Avg time to resolution" value={avgResolutionLabel} />
            </div>

            <Stack gap="comfortable">
              <Cluster gap="cozy" align="center">
                <Pill variant={activeFilter === 'all' ? 'accent' : 'filled'}
                  onClick={() => { setActiveFilter('all'); setDismissFilter('all'); }}>ALL OUTCOMES</Pill>
                {(['resolved', 'dismissed'] as const).map((v) => (
                  <Pill key={v} variant={activeFilter === v ? 'accent' : 'filled'}
                    onClick={() => { setActiveFilter(v); if (v !== 'dismissed') setDismissFilter('all'); }}>
                    {v === 'resolved' ? 'Resolved' : 'Dismissed'}
                  </Pill>
                ))}
                <Hairline orientation="vertical" style="strong" className="mx-1 h-5" />
                {TYPE_CHIPS.map((chip) => (
                  <Pill key={chip.value} variant={activeFilter === chip.value ? 'accent' : 'filled'}
                    onClick={() => { setActiveFilter(chip.value); setDismissFilter('all'); }}>
                    {chip.label}
                  </Pill>
                ))}
              </Cluster>

              {activeFilter === 'dismissed' && (
                <Cluster gap="cozy" align="center">
                  <MetaLabel tone="muted">DISMISSAL CATEGORY</MetaLabel>
                  <Pill variant={dismissFilter === 'all' ? 'accent' : 'filled'} onClick={() => setDismissFilter('all')}>All</Pill>
                  {DISMISS_CHIPS.map((chip) => (
                    <Pill key={chip.value} variant={dismissFilter === chip.value ? 'accent' : 'filled'}
                      onClick={() => setDismissFilter(chip.value)}>{chip.label}</Pill>
                  ))}
                </Cluster>
              )}

              <Cluster gap="cozy" align="center">
                <MetaLabel tone="muted">CONFIDENCE</MetaLabel>
                <Pill variant={confidenceFilter === 'all' ? 'accent' : 'filled'} onClick={() => setConfidenceFilter('all')}>All</Pill>
                {CONFIDENCE_CHIPS.map((chip) => (
                  <Pill key={chip.value} variant={confidenceFilter === chip.value ? 'accent' : 'filled'}
                    onClick={() => setConfidenceFilter(chip.value)}>{chip.label}</Pill>
                ))}
              </Cluster>
            </Stack>

            <Stack gap="comfortable">
              <Card padding="none">
                {filteredResolutions.length === 0 ? (
                  <EmptyState
                    variant="bare"
                    title={
                      resolutions.length === 0
                        ? 'No resolutions yet'
                        : 'No entries match the current filter'
                    }
                    body={
                      resolutions.length === 0
                        ? 'No conflicts have been resolved or dismissed yet.'
                        : 'Try a different outcome, confidence, or conflict type.'
                    }
                  />
                ) : (
                  <Table<ResolutionRow>
                    columns={columns}
                    rows={filteredResolutions as ResolutionRow[]}
                    zebra
                    rowKey={(row) => row.id}
                  />
                )}
              </Card>
              {expandedRow && renderExpandedDetail(expandedRow as ResolutionRow)}
            </Stack>
          </Stack>
        </PageContainer>
      </main>
    </div>
  );
}
