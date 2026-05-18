'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, ShieldAlert, CheckCircle, Info } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { mockUsers, mockSources } from '@/lib/mock-data';
import type { ConflictType, ResolutionLog } from '@/lib/types';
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
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';

type FilterValue = 'all' | 'resolved' | 'dismissed' | ConflictType;
type ResolutionRow = ResolutionLog & Record<string, unknown>;

const TYPE_CHIPS: { value: ConflictType; label: string }[] = [
  { value: 'dataset_version', label: 'Dataset version' },
  { value: 'timepoint', label: 'Timepoint' },
  { value: 'methodology', label: 'Methodology' },
  { value: 'unclassifiable', label: 'Unclassifiable' },
];

export default function AuditLog() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const router = useRouter();
  const { currentUser, submission, resolutions, conflicts, sections } =
    useAppContext();
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');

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

  const unresolvedCount = conflicts.filter(
    (c) => c.state === 'detected' || c.state === 'reviewed'
  ).length;
  const resolvedCount = conflicts.filter((c) => c.state === 'resolved').length;
  const dismissedCount = conflicts.filter((c) => c.state === 'dismissed').length;

  const filteredResolutions = resolutions.filter((res) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'resolved') return res.dismissed === false;
    if (activeFilter === 'dismissed') return res.dismissed === true;
    const conflict = conflicts.find((c) => c.id === res.conflictRecordId);
    return conflict?.conflictType === activeFilter;
  });

  const columns: TableColumn<ResolutionRow>[] = [
    {
      key: 'createdAt',
      header: 'Timestamp',
      weight: 1.1,
      render: (row) => (
        <MetaText tone="faint">
          {new Date(row.createdAt).toLocaleString()}
        </MetaText>
      ),
    },
    {
      key: 'section',
      header: 'Section',
      weight: 1,
      render: (row) => {
        const conflict = conflicts.find((c) => c.id === row.conflictRecordId);
        const section = sections.find((s) => s.id === conflict?.sectionId);
        return (
          <span className="font-medium text-ink">
            {section?.title || 'Unknown Section'}
          </span>
        );
      },
    },
    {
      key: 'action',
      header: 'Action',
      weight: 0.9,
      render: (row) =>
        row.dismissed ? (
          <Pill
            asStatic
            variant="filled"
            leadingIcon={<Info className="w-3.5 h-3.5" />}>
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
        ),
    },
    {
      key: 'rationale',
      header: 'Selected source / rationale',
      weight: 2.2,
      render: (row) => {
        const source = row.selectedSourceId
          ? mockSources[row.selectedSourceId]
          : null;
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
  ];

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
            <MetaText tone="faint">
              {submission.title} ({submission.ndaNumber})
            </MetaText>
          </Stack>
        </Cluster>
      </header>

      <main className="flex-1 w-full">
        <PageContainer size="lg">
          <Stack gap="section">
            <PageHeader
              kicker="AUDIT TRAIL"
              subtitle="Compliance-grade resolution history"
              title="Conflict resolutions"
            />

            <div className="grid grid-cols-3 gap-3">
              <Stat label="Unresolved" value={unresolvedCount} />
              <Stat label="Resolved" value={resolvedCount} />
              <Stat label="Dismissed" value={dismissedCount} />
            </div>

            <Cluster gap="cozy" align="center">
              <Pill
                variant={activeFilter === 'all' ? 'accent' : 'filled'}
                onClick={() => setActiveFilter('all')}>
                ALL OUTCOMES
              </Pill>
              {(
                [
                  { value: 'resolved' as const, label: 'Resolved' },
                  { value: 'dismissed' as const, label: 'Dismissed' },
                ] as const
              ).map((chip) => (
                <Pill
                  key={chip.value}
                  variant={activeFilter === chip.value ? 'accent' : 'filled'}
                  onClick={() => setActiveFilter(chip.value)}>
                  {chip.label}
                </Pill>
              ))}
              <span
                className="h-5 w-px bg-hairline-strong mx-1"
                aria-hidden="true"
              />
              {TYPE_CHIPS.map((chip) => (
                <Pill
                  key={chip.value}
                  variant={activeFilter === chip.value ? 'accent' : 'filled'}
                  onClick={() => setActiveFilter(chip.value)}>
                  {chip.label}
                </Pill>
              ))}
            </Cluster>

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
                      : 'Try a different outcome or conflict type.'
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
          </Stack>
        </PageContainer>
      </main>
    </div>
  );
}
